# config.py
import os
from typing import Dict, Any
from dotenv import load_dotenv
from neo4j import GraphDatabase
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

class Config:
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "your-production-key")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/edvolve")
    
    # Neo4j Graph Cluster Specifications
    NEO4J_URI: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    NEO4J_USER: str = os.getenv("NEO4J_USER", "neo4j")
    NEO4J_PASSWORD: str = os.getenv("NEO4J_PASSWORD", "password")

    # Edvolve Design Palette Integration for Log/Diagnostic Flag Tracking
    BRAND_HEX_IDENTITY: Dict[str, str] = {
        "PRIMARY_INDIGO": "#2D5BE3", # Intelligence, primary CTAs
        "SECONDARY_EMERALD": "#00C896", # Growth, success metrics
        "OPPORTUNITY_AMBER": "#F59E0B", # Weaknesses reframed as opportunities
        "DARK_SURFACE": "#1A1D2E"
    }

Base = declarative_base()

class MultiTenantDatabaseManager:
    def __init__(self):
        self.engine = create_engine(Config.DATABASE_URL, pool_size=20, max_overflow=10)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        self._neo4j_driver = None

    def get_neo4j_driver(self) -> GraphDatabase:
        if not self._neo4j_driver:
            self._neo4j_driver = GraphDatabase.driver(
                Config.NEO4J_URI,
                auth=(Config.NEO4J_USER, Config.NEO4J_PASSWORD)
            )
        return self._neo4j_driver

    def get_tenant_scoped_session(self, tenant_id: str):
        """
        Enforces tenant-scoped sessions by injecting the operational tenant identity context 
        directly into the underlying PostgreSQL transaction block context.
        """
        session = self.SessionLocal()
        # Enforce PostgreSQL multi-tenant isolation policy via session parameters
        session.execute(f"SET LOCAL app.current_tenant_id = '{tenant_id}';")
        return session

    def close_drivers(self):
        if self._neo4j_driver:
            self._neo4j_driver.close()

db_manager = MultiTenantDatabaseManager()