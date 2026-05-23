export interface Result<T> {
    correct: boolean;
    errorMessage?: string;
    errorCode?: string;
    object?: T;
    objects?: T extends Array<infer U> ? U[] : T[];
}