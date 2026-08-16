-- AlterTable
ALTER TABLE "CandidateExperience" ADD COLUMN     "referenceEmail" TEXT,
ADD COLUMN     "referenceName" TEXT,
ADD COLUMN     "referencePhone" TEXT,
ADD COLUMN     "referenceRole" TEXT;

-- AlterTable
ALTER TABLE "CandidateProfile" ADD COLUMN     "certifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "projects" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "references" TEXT[] DEFAULT ARRAY[]::TEXT[];
