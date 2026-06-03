import os
from datetime import datetime

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from pydantic import BaseModel
from prometheus_fastapi_instrumentator import Instrumentator
from kubernetes import client, config


from database import Base, engine, get_db
from models import Tenant, URL, HealthCheck
from auth import hash_password, verify_password, create_access_token

# =========================
# DATABASE INIT
# =========================

Base.metadata.create_all(bind=engine)


# =========================
# APP INIT
# =========================

app = FastAPI(
    title="DevShield API",
    description="Self-Healing Multi-Tenant URL Monitoring Backend",
    version="1.0.0"
)


# =========================
# CORS CONFIG
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# PROMETHEUS METRICS
# =========================

Instrumentator().instrument(app).expose(app)


# =========================
# SCHEMAS
# =========================

class TenantRegister(BaseModel):
    name: str
    email: str
    password: str


class TenantLogin(BaseModel):
    email: str
    password: str


class URLCreate(BaseModel):
    name: str
    url: str
    tenant_id: int | None = None


class HealthCheckCreate(BaseModel):
    url_id: int
    status_code: int
    latency_ms: float
    is_up: bool


# =========================
# KUBERNETES CONFIG HELPER
# =========================

def load_k8s_config():
    try:
        config.load_incluster_config()
    except Exception:
        config.load_kube_config()


# =========================
# BASIC ROUTE
# =========================

@app.get("/")
def home():
    return {
        "message": "DevShield API is running",
        "docs": "/docs",
        "metrics": "/metrics"
    }


# =========================
# AUTH + TENANTS
# =========================

@app.post("/api/tenants/register")
def register_tenant(data: TenantRegister, db: Session = Depends(get_db)):
    existing_tenant = db.query(Tenant).filter(Tenant.email == data.email).first()

    if existing_tenant:
        raise HTTPException(status_code=400, detail="Tenant already exists")

    tenant = Tenant(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password)
    )

    db.add(tenant)
    db.commit()
    db.refresh(tenant)

    return {
        "message": "Tenant registered successfully",
        "tenant_id": tenant.id,
        "name": tenant.name,
        "email": tenant.email
    }


@app.post("/api/auth/login")
def login(data: TenantLogin, db: Session = Depends(get_db)):
    tenant = db.query(Tenant).filter(Tenant.email == data.email).first()

    if not tenant:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, tenant.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({
        "sub": tenant.email,
        "tenant_id": tenant.id
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "tenant_id": tenant.id
    }


# =========================
# URL MANAGEMENT
# =========================

@app.post("/api/urls")
def add_url(data: URLCreate, db: Session = Depends(get_db)):
    tenant_id = data.tenant_id

    if tenant_id is None:
        tenant = db.query(Tenant).filter(Tenant.email == "default@devshield.local").first()

        if not tenant:
            tenant = Tenant(
                name="Default Tenant",
                email="default@devshield.local",
                hashed_password=hash_password("admin123")
            )
            db.add(tenant)
            db.commit()
            db.refresh(tenant)

        tenant_id = tenant.id
    else:
        tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
        if not tenant:
            raise HTTPException(status_code=404, detail="Tenant not found")

    new_url = URL(
        name=data.name,
        url=data.url,
        tenant_id=tenant_id
    )

    db.add(new_url)
    db.commit()
    db.refresh(new_url)

    return {
        "message": "URL added successfully",
        "id": new_url.id,
        "name": new_url.name,
        "url": new_url.url,
        "tenant_id": new_url.tenant_id
    }


@app.get("/api/urls")
def get_urls(db: Session = Depends(get_db)):
    urls = db.query(URL).all()

    result = []

    for item in urls:
        latest_check = (
            db.query(HealthCheck)
            .filter(HealthCheck.url_id == item.id)
            .order_by(desc(HealthCheck.checked_at))
            .first()
        )

        result.append({
            "id": item.id,
            "name": item.name,
            "url": item.url,
            "tenant_id": item.tenant_id,
            "latest_status": latest_check.status_code if latest_check else None,
            "latest_latency_ms": latest_check.latency_ms if latest_check else None,
            "is_up": latest_check.is_up if latest_check else None,
            "last_checked_at": latest_check.checked_at if latest_check else None
        })

    return result


@app.delete("/api/urls/{url_id}")
def delete_url(url_id: int, db: Session = Depends(get_db)):
    url = db.query(URL).filter(URL.id == url_id).first()

    if not url:
        raise HTTPException(status_code=404, detail="URL not found")

    db.delete(url)
    db.commit()

    return {
        "message": "URL deleted successfully"
    }


# =========================
# HEALTH CHECKS
# =========================

@app.post("/api/health-checks")
def create_health_check(data: HealthCheckCreate, db: Session = Depends(get_db)):
    url = db.query(URL).filter(URL.id == data.url_id).first()

    if not url:
        raise HTTPException(status_code=404, detail="URL not found")

    check = HealthCheck(
        url_id=data.url_id,
        status_code=data.status_code,
        latency_ms=data.latency_ms,
        is_up=data.is_up,
        checked_at=datetime.utcnow()
    )

    db.add(check)
    db.commit()
    db.refresh(check)

    return {
        "message": "Health check saved",
        "id": check.id,
        "url_id": check.url_id,
        "status_code": check.status_code,
        "latency_ms": check.latency_ms,
        "is_up": check.is_up,
        "checked_at": check.checked_at
    }


@app.get("/api/health-checks")
def get_health_checks(db: Session = Depends(get_db)):
    checks = (
        db.query(HealthCheck)
        .order_by(desc(HealthCheck.checked_at))
        .limit(100)
        .all()
    )

    return checks


@app.get("/api/health-checks/{url_id}")
def get_health_checks_by_url(url_id: int, db: Session = Depends(get_db)):
    checks = (
        db.query(HealthCheck)
        .filter(HealthCheck.url_id == url_id)
        .order_by(desc(HealthCheck.checked_at))
        .limit(50)
        .all()
    )

    return checks


# =========================
# REAL DASHBOARD
# =========================

@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    total_urls = db.query(URL).count()
    total_checks = db.query(HealthCheck).count()
    down_count = db.query(HealthCheck).filter(HealthCheck.is_up == False).count()

    avg_latency = db.query(func.avg(HealthCheck.latency_ms)).scalar()

    latest_checks = (
        db.query(HealthCheck)
        .order_by(desc(HealthCheck.checked_at))
        .limit(10)
        .all()
    )

    up_checks = db.query(HealthCheck).filter(HealthCheck.is_up == True).count()

    uptime_percentage = 0
    if total_checks > 0:
        uptime_percentage = round((up_checks / total_checks) * 100, 2)

    return {
        "active_urls": total_urls,
        "total_checks": total_checks,
        "downtime_incidents": down_count,
        "average_latency_ms": round(avg_latency or 0, 2),
        "uptime_percentage": uptime_percentage,
        "latest_checks": latest_checks
    }


@app.get("/api/k8s/pods")
def get_k8s_pods(namespace: str = "tenant-a"):
    load_k8s_config()
    v1 = client.CoreV1Api()

    pods = v1.list_namespaced_pod(namespace=namespace)
    result = []

    for pod in pods.items:
        restarts = 0
        ready = True

        if pod.status.container_statuses:
            for container in pod.status.container_statuses:
                restarts += container.restart_count
                if not container.ready:
                    ready = False

        result.append({
            "name": pod.metadata.name,
            "namespace": pod.metadata.namespace,
            "status": pod.status.phase,
            "pod_ip": pod.status.pod_ip,
            "node": pod.spec.node_name,
            "restarts": restarts,
            "ready": ready,
            "created_at": str(pod.metadata.creation_timestamp)
        })

    return result


# =========================
# KUBERNETES SERVICES
# =========================

@app.get("/api/k8s/services")
def get_k8s_services(namespace: str = "tenant-a"):
    load_k8s_config()
    v1 = client.CoreV1Api()

    services = v1.list_namespaced_service(namespace=namespace)
    result = []

    for svc in services.items:
        ports = []

        for port in svc.spec.ports:
            ports.append({
                "port": port.port,
                "target_port": str(port.target_port),
                "node_port": port.node_port
            })

        result.append({
            "name": svc.metadata.name,
            "type": svc.spec.type,
            "cluster_ip": svc.spec.cluster_ip,
            "ports": ports
        })

    return result


# =========================
# KUBERNETES HPA
# =========================

@app.get("/api/k8s/hpa")
def get_k8s_hpa(namespace: str = "tenant-a"):
    load_k8s_config()
    autoscaling = client.AutoscalingV2Api()

    hpas = autoscaling.list_namespaced_horizontal_pod_autoscaler(namespace=namespace)
    result = []

    for hpa in hpas.items:
        result.append({
            "name": hpa.metadata.name,
            "target": hpa.spec.scale_target_ref.name,
            "min_replicas": hpa.spec.min_replicas,
            "max_replicas": hpa.spec.max_replicas,
            "current_replicas": hpa.status.current_replicas,
            "desired_replicas": hpa.status.desired_replicas,
        })

    return result


# =========================
# KUBERNETES SUMMARY
# =========================

@app.get("/api/k8s/summary")
def get_k8s_summary(namespace: str = "tenant-a"):
    load_k8s_config()
    v1 = client.CoreV1Api()
    apps = client.AppsV1Api()

    pods = v1.list_namespaced_pod(namespace=namespace)
    deployments = apps.list_namespaced_deployment(namespace=namespace)
    services = v1.list_namespaced_service(namespace=namespace)

    total_restarts = 0
    running_pods = 0

    for pod in pods.items:
        if pod.status.phase == "Running":
            running_pods += 1

        if pod.status.container_statuses:
            for container in pod.status.container_statuses:
                total_restarts += container.restart_count

    return {
        "namespace": namespace,
        "running_pods": running_pods,
        "total_pods": len(pods.items),
        "deployments": len(deployments.items),
        "services": len(services.items),
        "total_restarts": total_restarts
    }