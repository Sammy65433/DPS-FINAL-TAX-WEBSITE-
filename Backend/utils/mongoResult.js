/**
 * Normalize findOneAndUpdate/findOneAndDelete results across MongoDB drivers.
 *
 * Driver 6+ returns the document directly by default. Older code (and calls
 * using includeResultMetadata) returns { value: document }. Supporting both
 * shapes prevents false "not found"/"not updated" responses after upgrades.
 */
export function unwrapMongoResult(result) {
    if (!result) return null;

    const hasValue = Object.prototype.hasOwnProperty.call(result, "value");
    const hasId = Object.prototype.hasOwnProperty.call(result, "_id");

    return hasValue && !hasId ? (result.value ?? null) : result;
}
