ALTER TABLE `emailDeliveries` MODIFY COLUMN `status` enum('pending','sent','delivered','opened','failed','bounced') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `emailDeliveries` MODIFY COLUMN `sentAt` timestamp;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `userId` int NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `ccEmails` text;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `bccEmails` text;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `message` text NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `documentUrl` varchar(1000) NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `trackingId` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `deliveredAt` timestamp;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `openCount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `clickedAt` timestamp;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `clickCount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `createdAt` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `emailDeliveries` ADD CONSTRAINT `emailDeliveries_trackingId_unique` UNIQUE(`trackingId`);