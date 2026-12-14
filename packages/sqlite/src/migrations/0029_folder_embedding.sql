ALTER TABLE `folder` ADD `embedding` blob;--> statement-breakpoint
ALTER TABLE `folder` ADD `embedding_status` text DEFAULT 'pending' NOT NULL;
