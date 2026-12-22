-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "published" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "featured" SET DEFAULT false;

-- Until now, unticking "featured" was how /admin marked a project as hidden.
UPDATE "Project" SET "published" = "featured";

-- CreateTable
CREATE TABLE "GithubConnection" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "login" TEXT NOT NULL,
    "tokenEncrypted" TEXT NOT NULL,
    "tokenHint" TEXT NOT NULL,
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GithubConnection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentUpdate" (
    "key" TEXT NOT NULL,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentUpdate_pkey" PRIMARY KEY ("key")
);
