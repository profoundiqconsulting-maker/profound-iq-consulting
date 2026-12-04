"""Add AI feedback and knowledge ingestion tables

Revision ID: 001_add_ai_feedback_tables
Revises: 
Create Date: 2026-12-03

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision = '001_add_ai_feedback_tables'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # ai_chat_feedback - thumbs up/down on AI tutor responses
    op.create_table(
        'ai_chat_feedback',
        sa.Column('id', mysql.INTEGER(), autoincrement=True, nullable=False),
        sa.Column('message_id', mysql.INTEGER(), nullable=False),
        sa.Column('user_open_id', mysql.VARCHAR(length=64), nullable=False),
        sa.Column('rating', mysql.SMALLINT(), nullable=False),
        sa.Column('comment', mysql.TEXT(), nullable=True),
        sa.Column('created_at', mysql.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        mysql_charset='utf8mb4',
        mysql_collate='utf8mb4_unicode_ci',
        mysql_engine='InnoDB'
    )
    op.create_index('ix_ai_chat_feedback_message_id', 'ai_chat_feedback', ['message_id'], unique=False)
    op.create_index('ix_ai_chat_feedback_user_open_id', 'ai_chat_feedback', ['user_open_id'], unique=False)

    # ai_knowledge_ingestion_log - audit log for course material -> ChromaDB ingestion
    op.create_table(
        'ai_knowledge_ingestion_log',
        sa.Column('id', mysql.INTEGER(), autoincrement=True, nullable=False),
        sa.Column('source_type', mysql.VARCHAR(length=24), nullable=False),
        sa.Column('source_id', mysql.VARCHAR(length=120), nullable=False),
        sa.Column('chroma_collection', mysql.VARCHAR(length=120), nullable=False),
        sa.Column('chunks_indexed', mysql.INTEGER(), server_default=sa.text('0'), nullable=False),
        sa.Column('status', mysql.VARCHAR(length=24), server_default=sa.text("'pending'"), nullable=False),
        sa.Column('error_message', mysql.TEXT(), nullable=True),
        sa.Column('started_at', mysql.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.Column('completed_at', mysql.TIMESTAMP(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        mysql_charset='utf8mb4',
        mysql_collate='utf8mb4_unicode_ci',
        mysql_engine='InnoDB'
    )
    op.create_index('ix_ai_knowledge_ingestion_log_status', 'ai_knowledge_ingestion_log', ['status'], unique=False)
    op.create_unique_constraint('ai_knowledge_ingestion_log_unique_source', 'ai_knowledge_ingestion_log', ['source_type', 'source_id'])

    # ai_model_usage - token/cost tracking per user (optional)
    op.create_table(
        'ai_model_usage',
        sa.Column('id', mysql.INTEGER(), autoincrement=True, nullable=False),
        sa.Column('user_open_id', mysql.VARCHAR(length=64), nullable=False),
        sa.Column('session_id', mysql.INTEGER(), nullable=True),
        sa.Column('model', mysql.VARCHAR(length=80), nullable=False),
        sa.Column('prompt_tokens', mysql.INTEGER(), server_default=sa.text('0'), nullable=False),
        sa.Column('completion_tokens', mysql.INTEGER(), server_default=sa.text('0'), nullable=False),
        sa.Column('total_tokens', mysql.INTEGER(), server_default=sa.text('0'), nullable=False),
        sa.Column('estimated_cost_usd', mysql.DECIMAL(precision=10, scale=6), nullable=True),
        sa.Column('created_at', mysql.TIMESTAMP(), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        mysql_charset='utf8mb4',
        mysql_collate='utf8mb4_unicode_ci',
        mysql_engine='InnoDB'
    )
    op.create_index('ix_ai_model_usage_user_open_id', 'ai_model_usage', ['user_open_id'], unique=False)
    op.create_index('ix_ai_model_usage_created_at', 'ai_model_usage', ['created_at'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_ai_model_usage_created_at', table_name='ai_model_usage')
    op.drop_index('ix_ai_model_usage_user_open_id', table_name='ai_model_usage')
    op.drop_table('ai_model_usage')

    op.drop_constraint('ai_knowledge_ingestion_log_unique_source', 'ai_knowledge_ingestion_log', type_='unique')
    op.drop_index('ix_ai_knowledge_ingestion_log_status', table_name='ai_knowledge_ingestion_log')
    op.drop_table('ai_knowledge_ingestion_log')

    op.drop_index('ix_ai_chat_feedback_user_open_id', table_name='ai_chat_feedback')
    op.drop_index('ix_ai_chat_feedback_message_id', table_name='ai_chat_feedback')
    op.drop_table('ai_chat_feedback')