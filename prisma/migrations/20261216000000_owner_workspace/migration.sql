-- CreateTable
CREATE TABLE "Workspace" (
    "teacherId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "defaultFee" INTEGER NOT NULL DEFAULT 0,
    "defaultQuota" INTEGER NOT NULL DEFAULT 12,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("teacherId")
);

-- AddForeignKey
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE CASCADE ON UPDATE CASCADE;
