import { FlightLog, FlightLogEvent } from './types';
export interface ParseLogOptions {
    /** Maximum number of columns in the row header line. Default 512. */
    maxColumns?: number;
    /** Maximum number of data rows. Default 100000. */
    maxRows?: number;
}
export type Subscriber<T> = (value: T) => void;
export type ErrorSubscriber = (value: any) => void;
export type CompletionSubscriber = () => void;
export interface QuasiObservable<T> {
    subscribe(sub: Subscriber<T>, errSub?: ErrorSubscriber, completionSub?: CompletionSubscriber): void;
    toPromise(): Promise<T>;
}
export declare class QuasiSubject<T> implements QuasiObservable<T> {
    private subscribers;
    private errorSubscribers;
    private completionSubscribers;
    private isFinished;
    next(value: T): void;
    complete(): void;
    error(error: any): void;
    subscribe(sub: Subscriber<T>, errSub?: ErrorSubscriber, completionSub?: CompletionSubscriber): void;
    toPromise(): Promise<T>;
}
export declare function parseLogStream(logStream: QuasiSubject<string>, options?: ParseLogOptions): QuasiObservable<FlightLogEvent>;
export declare function parseLog(log: String, options?: ParseLogOptions): Promise<FlightLog>;
export declare function fromUtcDateStr(utcDateStr: string): Date | null;
