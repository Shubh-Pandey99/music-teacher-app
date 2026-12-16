-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "amountPaise" INTEGER,
ADD COLUMN     "reference" TEXT,
ADD COLUMN     "refundOf" TEXT;

-- CreateTable
CREATE TABLE "Agreement" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "paise" INTEGER NOT NULL,
    "classes" INTEGER NOT NULL,

    CONSTRAINT "Agreement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Agreement_studentId_start_key" ON "Agreement"("studentId", "start");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_reference_key" ON "Payment"("reference");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_refundOf_fkey" FOREIGN KEY ("refundOf") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Agreement" ADD CONSTRAINT "Agreement_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;
