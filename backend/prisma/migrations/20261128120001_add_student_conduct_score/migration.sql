-- Add conduct score to Student
-- Students start with a conduct score of 40/40. Approved incidents
-- deduct the linked rule's deductionPoints exactly once.
ALTER TABLE `Student` ADD COLUMN `conductScore` INTEGER NOT NULL DEFAULT 40;