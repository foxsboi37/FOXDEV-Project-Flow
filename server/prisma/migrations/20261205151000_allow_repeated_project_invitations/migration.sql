DROP INDEX IF EXISTS "ProjectInvitation_projectId_email_status_key";
CREATE INDEX IF NOT EXISTS "ProjectInvitation_projectId_email_status_idx"
  ON "ProjectInvitation"("projectId", "email", "status");
