-- Add configurable conduct deduction points to Rule
-- Every conduct rule can now define how many conduct points it deducts
-- from a student's conduct score (starting score is 40/40).
ALTER TABLE `Rule` ADD COLUMN `deductionPoints` INTEGER NOT NULL DEFAULT 0;