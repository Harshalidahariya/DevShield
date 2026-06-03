import os
import time
import requests
from datetime import datetime

from sqlalchemy import create_engine, Column, Integer, String, Boolean, Float, ForeignKey, DateTime
from sqlalchemy.orm import sessionmaker, declarative_base


DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://admin:admin@localhost:5432/devshield"
)

Base = declarative_base()
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


class URL(Base):
    __tablename__ = "urls"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    url = Column(String, nullable=False)
    tenant_id = Column(Integer, nullable=False)
    created_at = Column(DateTime)


class HealthCheck(Base):
    __tablename__ = "health_checks"

    id = Column(Integer, primary_key=True, index=True)
    url_id = Column(Integer, ForeignKey("urls.id"), nullable=False)
    status_code = Column(Integer, nullable=False)
    latency_ms = Column(Float, nullable=False)
    is_up = Column(Boolean, nullable=False)
    checked_at = Column(DateTime, default=datetime.utcnow)


def check_url(target_url):
    try:
        start_time = time.time()
        headers = {
                "User-Agent": "Mozilla/5.0"
        }

        response = requests.get(
                target_url,
                timeout=10,
                headers=headers
        )
        latency_ms = round((time.time() - start_time) * 1000, 2)

        return response.status_code, latency_ms, 200 <= response.status_code < 500

    except Exception:
        return 0, 0, False


def run_checker():
    print("DevShield Checker Worker started...")

    while True:
        db = SessionLocal()

        try:
            urls = db.query(URL).all()
            print(f"Checking {len(urls)} URL(s) at {datetime.utcnow()}")

            for item in urls:
                status_code, latency_ms, is_up = check_url(item.url)

                check = HealthCheck(
                    url_id=item.id,
                    status_code=status_code,
                    latency_ms=latency_ms,
                    is_up=is_up,
                    checked_at=datetime.utcnow()
                )

                db.add(check)
                db.commit()

                print(
                    f"{item.name} | {item.url} | "
                    f"Status: {status_code} | "
                    f"Latency: {latency_ms} ms | "
                    f"UP: {is_up}"
                )

        except Exception as e:
            print("Checker error:", str(e))

        finally:
            db.close()

        time.sleep(30)


if __name__ == "__main__":
    run_checker()