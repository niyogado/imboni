-- Create ConductDeduction table
-- Records each conduct points deduction applied to a student when an
-- approved incident is processed. incidentId is unique so an incident
-- can only deduct conduct marks once (idempotent approval).
CREATE TABLE `ConductDeduction` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentId` INTEGER NOT NULL,
    `incidentId` INTEGER NOT NULL,
    `ruleId` INTEGER NULL,
    `pointsDeducted` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ConductDeduction_incidentId_key`(`incidentId`),
    INDEX `ConductDeduction_studentId_idx`(`studentId`),
    INDEX `ConductDeduction_incidentId_idx`(`incidentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `ConductDeduction` ADD CONSTRAINT `ConductDeduction_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `Student`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ConductDeduction` ADD CONSTRAINT `ConductDeduction_incidentId_fkey` FOREIGN KEY (`incidentId`) REFERENCES `Incident`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ConductDeduction` ADD CONSTRAINT `ConductDeduction_ruleId_fkey` FOREIGN KEY (`ruleId`) REFERENCES `Rule`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;