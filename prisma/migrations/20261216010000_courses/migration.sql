-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassGroup" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ClassGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enrolment" (
    "teacherId" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,

    CONSTRAINT "Enrolment_pkey" PRIMARY KEY ("teacherId","groupId","studentId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Course_teacherId_id_key" ON "Course"("teacherId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Course_teacherId_subject_name_key" ON "Course"("teacherId", "subject", "name");

-- CreateIndex
CREATE UNIQUE INDEX "ClassGroup_teacherId_id_key" ON "ClassGroup"("teacherId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ClassGroup_teacherId_courseId_name_key" ON "ClassGroup"("teacherId", "courseId", "name");

-- CreateIndex
CREATE INDEX "Enrolment_teacherId_studentId_idx" ON "Enrolment"("teacherId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_teacherId_id_key" ON "Student"("teacherId", "id");

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassGroup" ADD CONSTRAINT "ClassGroup_teacherId_courseId_fkey" FOREIGN KEY ("teacherId", "courseId") REFERENCES "Course"("teacherId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrolment" ADD CONSTRAINT "Enrolment_teacherId_groupId_fkey" FOREIGN KEY ("teacherId", "groupId") REFERENCES "ClassGroup"("teacherId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrolment" ADD CONSTRAINT "Enrolment_teacherId_studentId_fkey" FOREIGN KEY ("teacherId", "studentId") REFERENCES "Student"("teacherId", "id") ON DELETE CASCADE ON UPDATE CASCADE;
