/*
  Warnings:

  - A unique constraint covering the columns `[courseCode]` on the table `tasks` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "courseCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "tasks_courseCode_key" ON "tasks"("courseCode");
