# supabase_config.py
import os
from typing import Dict
from dotenv import load_dotenv
from neo4j import GraphDatabase
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

class Config:
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "your-production-key")
    
    # Supabase Connection Variables (Use the Connection String provided in your Supabase DB settings)
    SUPABASE_DB_URL: str = os.getenv("SUPABASE_DB_URL", "postgresql://postgres:[password]@aws-0-us-east-1.pooler.supabase.com:5432/postgres")
    
    # Neo4j Graph Configurations
    NEO4J_URI: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    NEO4J_USER: str = os.getenv("NEO4J_USER", "neo4j")
    NEO4J_PASSWORD: str = os.getenv("NEO4J_PASSWORD", "password")

    # Edvolve UI Compliance Mapping
    BRAND_HEX_IDENTITY: Dict[str, str] = {
        "PRIMARY_INDIGO": "#2D5BE3",
        "SECONDARY_EMERALD": "#00C896",
        "OPPORTUNITY_AMBER": "#F59E0B",
        "DARK_SURFACE": "#1A1D2E"
    }

Base = declarative_base()

class SupabaseMLDatabaseManager:
    def __init__(self):
        # Initializing pooled connection pointing directly to Supabase transaction pooler
        self.engine = create_engine(Config.SUPABASE_DB_URL, pool_size=10, max_overflow=5)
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
        Retrieves a session and binds the active tenant_id context. 
        Supabase RLS policies use this context parameter to automatically screen queries.
        """
        session = self.SessionLocal()
        # Set runtime configuration variable evaluated by Supabase RLS policies
        session.execute(text(f"SET LOCAL request.jwt.claim.tenant_id = '{tenant_id}';"))
        return session

    def close_drivers(self):
        if self._neo4j_driver:
            self._neo4j_driver.close()

supabase_db_manager = SupabaseMLDatabaseManager()