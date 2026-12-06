import mongoose, { Schema } from 'mongoose';
const AuditRecordSchema = new Schema({
    eventId: { type: String, required: true, unique: true, index: true }, callId: { type: String, required: true, index: true }, timestamp: { type: Date, required: true }, status: { type: String, required: true, index: true }, findings: { type: [Schema.Types.Mixed], default: [] }, policyVersion: { type: String, required: true }, engineVersion: { type: String, required: true }, processingMs: { type: Number, required: true },
}, { timestamps: true, versionKey: false });
export const AuditRecord = mongoose.model('AuditRecord', AuditRecordSchema);
