/** Puts a layer on the Esc stack; returns the function that takes it off. Call it when the layer opens. */
export declare function pushEscape(close: () => void): () => void;
