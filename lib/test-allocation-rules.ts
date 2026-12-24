
import { getAllocationRules } from "./allocation";

for (const serviceId of [1, 2, 3]) {
  console.log(
    `Service ${serviceId}:`,
    getAllocationRules(serviceId)
  );
}
