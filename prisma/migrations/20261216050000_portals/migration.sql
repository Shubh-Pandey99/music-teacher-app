-- CreateTable
CREATE TABLE "TeachingPage" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "subjects" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TeachingPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trial" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "learner" TEXT,
    "contact" TEXT,
    "converted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Trial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccessGrant" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "accountId" TEXT,
    "studentId" TEXT,
    "role" TEXT NOT NULL,
    "digest" TEXT,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccessGrant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TeachingPage_teacherId_key" ON "TeachingPage"("teacherId");

-- CreateIndex
CREATE UNIQUE INDEX "Trial_lessonId_key" ON "Trial"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "AccessGrant_digest_key" ON "AccessGrant"("digest");

-- CreateIndex
CREATE INDEX "AccessGrant_teacherId_idx" ON "AccessGrant"("teacherId");

-- CreateIndex
CREATE INDEX "AccessGrant_accountId_idx" ON "AccessGrant"("accountId");

-- AddForeignKey
ALTER TABLE "TeachingPage" ADD CONSTRAINT "TeachingPage_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trial" ADD CONSTRAINT "Trial_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccessGrant" ADD CONSTRAINT "AccessGrant_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccessGrant" ADD CONSTRAINT "AccessGrant_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Teacher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccessGrant" ADD CONSTRAINT "AccessGrant_teacherId_studentId_fkey" FOREIGN KEY ("teacherId", "studentId") REFERENCES "Student"("teacherId", "id") ON DELETE CASCADE ON UPDATE CASCADE;
