import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const scores = pgTable("scores", {
    id: text("id").primaryKey(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
});