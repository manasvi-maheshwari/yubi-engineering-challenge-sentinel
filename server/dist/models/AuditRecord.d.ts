import mongoose from 'mongoose';
export declare const AuditRecord: mongoose.Model<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}> & {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
    versionKey: false;
}, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}>> & mongoose.FlatRecord<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
