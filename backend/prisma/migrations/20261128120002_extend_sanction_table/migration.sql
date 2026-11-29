-- Extend Sanction with incident linkage, issuer and conduct penalty fields
-- Sanctions are linked to approved incidents and issued by a staff member.
ALTER TABLE `Sanction` ADD COLUMN `incidentId` INTEGER NULL;
ALTER TABLE `Sanction` ADD COLUMN `issuedById` INTEGER NULL;
ALTER TABLE `Sanction` ADD COLUMN `issuedAt` DATETIME(3) NULL;
ALTER TABLE `Sanction` ADD COLUMN `durationDays` INTEGER NULL;
ALTER TABLE `Sanction` ADD COLUMN `startDate` DATETIME(3) NULL;
ALTER TABLE `Sanction` ADD COLUMN `endDate` DATETIME(3) NULL;
ALTER TABLE `Sanction` ADD COLUMN `penaltyPoints` INTEGER NULL DEFAULT 0;

-- Enforce NOT NULL on issuedById (safe on empty/dev tables; backfill first
-- if the table already contains rows)
ALTER TABLE `Sanction` MODIFY COLUMN `issuedById` INTEGER NOT NULL;

ALTER TABLE `Sanction` ADD INDEX `Sanction_incidentId_idx`(`incidentId`);
ALTER TABLE `Sanction` ADD INDEX `Sanction_issuedById_idx`(`issuedById`);
ALTER TABLE `Sanction` ADD INDEX `Sanction_isActive_idx`(`isActive`);

ALTER TABLE `Sanction` ADD CONSTRAINT `Sanction_incidentId_fkey` FOREIGN KEY (`incidentId`) REFERENCES `Incident`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `Sanction` ADD CONSTRAINT `Sanction_issuedById_fkey` FOREIGN KEY (`issuedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;