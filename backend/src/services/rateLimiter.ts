
import Bottleneck from "bottleneck";

const rateLimiter = new Bottleneck({
  minTime: 200,
  maxConcurrent: 1,
});

export default rateLimiter;
