from datetime import datetime
from typing import Optional, List
from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    JSON,
    ForeignKey,
    UniqueConstraint,
    Index,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    open_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    name: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(320), unique=True, nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(32), unique=True, nullable=True)
    username: Mapped[Optional[str]] = mapped_column(String(40), unique=True, nullable=True)
    password_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    password_reset_token_hash: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    password_reset_expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    email_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    login_method: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    role: Mapped[str] = mapped_column(String(32), default="user", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )
    last_signed_in: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)
    notification_preferences: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    timezone: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    learning_goals: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    recommendation_answers: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    cohort: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    leaderboard_opt_in: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    leaderboard_display_name: Mapped[Optional[str]] = mapped_column(String(80), nullable=True)
    export_preferences: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    export_logo_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    security_question1: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    security_answer1_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    security_question2: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    security_answer2_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    # Relationships removed - no FK in DB schema


class UserSession(Base):
    __tablename__ = "user_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    open_id: Mapped[str] = mapped_column("openId", String(64), nullable=False)
    token_hash: Mapped[str] = mapped_column("tokenHash", String(64), unique=True, nullable=False)
    network_hash: Mapped[Optional[str]] = mapped_column("networkHash", String(64), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column("userAgent", String(512), nullable=True)
    device_type: Mapped[Optional[str]] = mapped_column("deviceType", String(32), nullable=True)
    estimated_location: Mapped[Optional[str]] = mapped_column("estimatedLocation", String(120), nullable=True)
    trusted_device: Mapped[bool] = mapped_column("trustedDevice", Boolean, default=False, nullable=False)
    trust_expires_at: Mapped[Optional[datetime]] = mapped_column("trustExpiresAt", DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column("createdAt", DateTime, default=func.now(), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column("lastSeenAt", DateTime, default=func.now(), nullable=False)
    expires_at: Mapped[Optional[datetime]] = mapped_column("expiresAt", DateTime, nullable=True)
    revoked_at: Mapped[Optional[datetime]] = mapped_column("revokedAt", DateTime, nullable=True)

    # Relationships removed - no FK in DB schema


class LoginEvent(Base):
    __tablename__ = "login_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    open_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    identifier_type: Mapped[str] = mapped_column(String(16), nullable=False)
    success: Mapped[bool] = mapped_column(Boolean, nullable=False)
    failure_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    network_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    network_address: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    device_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    estimated_location: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class AuthLoginAttempt(Base):
    __tablename__ = "auth_login_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    identifier_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    network_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    failed_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    window_started_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    last_failed_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    alert_sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    __table_args__ = (
        UniqueConstraint("identifier_hash", "network_hash", name="auth_login_attempts_identifier_network_unique"),
    )


class LoginUnlockAudit(Base):
    __tablename__ = "login_unlock_audits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    target_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    target_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    cleared_attempt_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class VerificationRevocationAudit(Base):
    __tablename__ = "verification_revocation_audits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    target_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    target_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    actor_email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class ResetLinkRevocationAudit(Base):
    __tablename__ = "reset_link_revocation_audits"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    target_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    target_email: Mapped[str] = mapped_column(String(320), nullable=False)
    actor_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    actor_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    revoked_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class UnlockAuditExportDownload(Base):
    __tablename__ = "unlock_audit_export_downloads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    admin_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    admin_name: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    filename: Mapped[str] = mapped_column(String(220), nullable=False)
    filter_summary: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)


class AdminSecuritySettings(Base):
    __tablename__ = "admin_security_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    admin_open_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    alert_threshold: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    review_window_days: Mapped[int] = mapped_column(Integer, default=7, nullable=False)
    login_event_retention_days: Mapped[int] = mapped_column(Integer, default=90, nullable=False)
    lockout_window_seconds: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class AdminSystemSettings(Base):
    __tablename__ = "admin_system_settings"

    setting_key: Mapped[str] = mapped_column(String(80), primary_key=True)
    setting_value: Mapped[str] = mapped_column(Text, nullable=False)
    masked: Mapped[str] = mapped_column(String(20), default="plain", nullable=False)
    updated_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class AdminAnalyticsSettings(Base):
    __tablename__ = "admin_analytics_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    admin_open_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    paid_benchmark: Mapped[int] = mapped_column(Integer, default=35, nullable=False)
    download_benchmark: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class AdminCertificateSettings(Base):
    __tablename__ = "admin_certificate_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    admin_open_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    trainer_name: Mapped[str] = mapped_column(String(160), default="Stephen Mwihaki", nullable=False)
    trainer_title: Mapped[str] = mapped_column(String(160), default="Managing Director", nullable=False)
    signature_data_uri: Mapped[str] = mapped_column(Text, nullable=False)
    field_layout: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    custom_elements: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now(), nullable=False
    )


class StaffInvitation(Base):
    __tablename__ = "staff_invitations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(320), nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="staff", nullable=False)
    token_hash: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    invited_by_open_id: Mapped[str] = mapped_column(String(64), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    accepted_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), nullable=False)