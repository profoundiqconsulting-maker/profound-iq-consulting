"""Tests for database setup (no live MySQL required)."""

from sqlalchemy.orm import Session

from app.database import Base, engine, SessionLocal, get_db


def test_engine_and_metadata_created():
    assert engine is not None
    assert SessionLocal is not None
    assert Base.metadata is not None


def test_get_db_yields_session():
    generator = get_db()
    session = next(generator)
    try:
        assert isinstance(session, Session)
    finally:
        try:
            generator.close()
        except (StopIteration, GeneratorExit):
            pass
