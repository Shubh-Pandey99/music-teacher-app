BEGIN;
-- DropIndex
DROP INDEX "Attendance_studentId_date_key";

-- AlterTable
ALTER TABLE "Attendance" ADD COLUMN     "sessionKey" TEXT NOT NULL DEFAULT 'daily';

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "zone" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Scheduled',
    "history" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "revision" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lesson_teacherId_day_idx" ON "Lesson"("teacherId", "day");

-- CreateIndex
CREATE UNIQUE INDEX "Attendance_studentId_date_sessionKey_key" ON "Attendance"("studentId", "date", "sessionKey");

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_teacherId_groupId_fkey" FOREIGN KEY ("teacherId", "groupId") REFERENCES "ClassGroup"("teacherId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "Lesson_active_time" ON "Lesson" ("teacherId","day","time","zone") WHERE "state"='Scheduled';
CREATE INDEX "Attendance_sessionKey_idx" ON "Attendance" ("sessionKey") WHERE "sessionKey" <> 'daily';
COMMIT;
