import type ModuleInstance from './main.js'
import {
	UpdateFeedbacks as UpdateOmeMs42Feedbacks,
	type FeedbacksSchema as OmeMs42FeedbacksSchema,
} from './feedbacks/ome-ms42.js'
import {
	UpdateFeedbacks as UpdateOmeMs52wFeedbacks,
	type FeedbacksSchema as OmeMs52wFeedbacksSchema,
} from './feedbacks/ome-ms52w.js'
import {
	UpdateFeedbacks as UpdateOmePs62Feedbacks,
	type FeedbacksSchema as OmePs62FeedbacksSchema,
} from './feedbacks/ome-ps62.js'
import {
	UpdateFeedbacks as UpdateOmeSw32Feedbacks,
	type FeedbacksSchema as OmeSw32FeedbacksSchema,
} from './feedbacks/ome-sw32.js'

type ModelFeedbacksSchema =
	OmeMs42FeedbacksSchema | OmeMs52wFeedbacksSchema | OmePs62FeedbacksSchema | OmeSw32FeedbacksSchema
type KeysOfUnion<T> = T extends T ? keyof T : never
type SchemaForKey<T, K extends PropertyKey> = T extends Record<K, infer Value> ? Value : never

export type FeedbacksSchema = {
	[K in KeysOfUnion<ModelFeedbacksSchema>]: SchemaForKey<ModelFeedbacksSchema, K>
}

export function UpdateFeedbacks(self: ModuleInstance): void {
	const model = String(self.config.model)

	switch (model) {
		case 'ome-ms52w':
			UpdateOmeMs52wFeedbacks(self)
			return
		case 'ome-ps62':
			UpdateOmePs62Feedbacks(self)
			return
		case 'ome-sw32':
			UpdateOmeSw32Feedbacks(self)
			return
		default:
			UpdateOmeMs42Feedbacks(self)
	}
}
