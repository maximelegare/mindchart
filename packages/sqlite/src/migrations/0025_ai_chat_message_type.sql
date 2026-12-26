ALTER TABLE `ai_chat_message` ADD `type` text DEFAULT 'message' NOT NULL;--> statement-breakpoint
UPDATE `ai_chat_message` SET `type` = 'generated-note' WHERE `tool_name` = 'create_note' OR (`note_id` IS NOT NULL AND `note_id` != '');
