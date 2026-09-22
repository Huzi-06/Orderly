import requests
import time
import statistics
from concurrent.futures import ThreadPoolExecutor, as_completed

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

API_URL = "https://oxzkyb02sc.execute-api.us-east-1.amazonaws.com/prod"

NUM_ORDERS = 100
CONCURRENCY = 10

payload = {
    "items": [
        {
            "productId": "KB101",
            "name": "Mechanical Keyboard",
            "quantity": 1,
            "price": 99
        }
    ]
}


# --------------------------------------------------
# CREATE ORDER
# --------------------------------------------------

def create_order():
    start = time.perf_counter()

    try:
        response = requests.post(
            f"{API_URL}/orders",
            json=payload,
            timeout=10
        )

        latency_ms = (time.perf_counter() - start) * 1000

        # Successful order
        if response.status_code == 201:
            data = response.json()

            return {
                "success": True,
                "latency": latency_ms,
                "orderID": data.get("orderID"),
                "statusCode": response.status_code
            }

        # HTTP failure
        print(
            f"FAILED | "
            f"Status: {response.status_code} | "
            f"Latency: {latency_ms:.2f} ms | "
            f"Response: {response.text}"
        )

        return {
            "success": False,
            "latency": latency_ms,
            "orderID": None,
            "statusCode": response.status_code
        }

    except requests.exceptions.Timeout:
        latency_ms = (time.perf_counter() - start) * 1000

        print(
            f"FAILED | "
            f"Status: TIMEOUT | "
            f"Latency: {latency_ms:.2f} ms"
        )

        return {
            "success": False,
            "latency": latency_ms,
            "orderID": None,
            "statusCode": "TIMEOUT"
        }

    except Exception as e:
        latency_ms = (time.perf_counter() - start) * 1000

        print(
            f"FAILED | "
            f"Status: ERROR | "
            f"Latency: {latency_ms:.2f} ms | "
            f"Error: {e}"
        )

        return {
            "success": False,
            "latency": latency_ms,
            "orderID": None,
            "statusCode": "ERROR"
        }


# --------------------------------------------------
# RUN LOAD TEST
# --------------------------------------------------

print()
print("========================================")
print("       CLOUDCART LOAD TEST")
print("========================================")
print(f"Orders:       {NUM_ORDERS}")
print(f"Concurrency:  {CONCURRENCY}")
print("========================================")
print()

test_start = time.perf_counter()

results = []

with ThreadPoolExecutor(max_workers=CONCURRENCY) as executor:

    futures = [
        executor.submit(create_order)
        for _ in range(NUM_ORDERS)
    ]

    for future in as_completed(futures):
        results.append(future.result())

test_duration = time.perf_counter() - test_start


# --------------------------------------------------
# ANALYZE RESULTS
# --------------------------------------------------

successful = [
    result
    for result in results
    if result["success"]
]

failed = [
    result
    for result in results
    if not result["success"]
]

latencies = sorted(
    result["latency"]
    for result in successful
)


# --------------------------------------------------
# CALCULATE LATENCY METRICS
# --------------------------------------------------

if latencies:

    average_latency = statistics.mean(latencies)

    median_latency = statistics.median(latencies)

    p95_index = max(
        0,
        int(0.95 * len(latencies)) - 1
    )

    p99_index = max(
        0,
        int(0.99 * len(latencies)) - 1
    )

    p95_latency = latencies[p95_index]
    p99_latency = latencies[p99_index]

    min_latency = min(latencies)
    max_latency = max(latencies)

else:

    average_latency = 0
    median_latency = 0
    p95_latency = 0
    p99_latency = 0
    min_latency = 0
    max_latency = 0


# --------------------------------------------------
# CALCULATE THROUGHPUT
# --------------------------------------------------

throughput = (
    len(successful) / test_duration
    if test_duration > 0
    else 0
)

success_rate = (
    len(successful) / NUM_ORDERS
) * 100


# --------------------------------------------------
# FAILURE BREAKDOWN
# --------------------------------------------------

failure_codes = {}

for result in failed:

    code = result["statusCode"]

    failure_codes[code] = (
        failure_codes.get(code, 0) + 1
    )


# --------------------------------------------------
# PRINT RESULTS
# --------------------------------------------------

print()
print("========================================")
print("              RESULTS")
print("========================================")

print(f"Orders sent:       {NUM_ORDERS}")
print(f"Successful:        {len(successful)}")
print(f"Failed:            {len(failed)}")
print(f"Success rate:      {success_rate:.2f}%")

print()

print(f"Total time:        {test_duration:.2f} sec")
print(f"Throughput:        {throughput:.2f} orders/sec")

print()

print(f"Min latency:       {min_latency:.2f} ms")
print(f"Median latency:    {median_latency:.2f} ms")
print(f"Average latency:   {average_latency:.2f} ms")
print(f"P95 latency:       {p95_latency:.2f} ms")
print(f"P99 latency:       {p99_latency:.2f} ms")
print(f"Max latency:       {max_latency:.2f} ms")

print("========================================")


# --------------------------------------------------
# PRINT FAILURE SUMMARY
# --------------------------------------------------

if failed:

    print()
    print("FAILURE BREAKDOWN")
    print("----------------------------------------")

    for code, count in failure_codes.items():
        print(f"{code}: {count}")

    print("----------------------------------------")

else:

    print()
    print("No failed requests ✓")


# --------------------------------------------------
# SAVE SUCCESSFUL ORDER IDS
# --------------------------------------------------

order_ids = [
    result["orderID"]
    for result in successful
    if result["orderID"]
]

with open("order_ids.txt", "w") as file:

    for order_id in order_ids:
        file.write(order_id + "\n")


print()
print(
    f"Saved {len(order_ids)} successful "
    f"order IDs to order_ids.txt"
)