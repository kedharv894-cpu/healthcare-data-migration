
export const createBatches = <T>(
    records: T[],
    batchSize: number = 100
  ): T[][] => {
    if (batchSize < 1 || batchSize > 100) {
      throw new Error("Batch size must be between 1 and 100");
    }
  
    const batches: T[][] = [];
  
    for (let i = 0; i < records.length; i += batchSize) {
      batches.push(records.slice(i, i + batchSize));
    }
  
    return batches;
  };
  