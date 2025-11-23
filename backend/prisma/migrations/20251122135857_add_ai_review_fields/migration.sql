-- AlterEnum
ALTER TYPE "PracticeStatus" ADD VALUE 'PENDING_REVIEW';

-- AlterTable
ALTER TABLE "practices" ADD COLUMN     "aiFeedback" TEXT,
ADD COLUMN     "aiScore" DOUBLE PRECISION,
ADD COLUMN     "mentorFeedback" TEXT,
ADD COLUMN     "mentorScore" DOUBLE PRECISION;
