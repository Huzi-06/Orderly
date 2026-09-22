import requests
import time
import statistics
from concurrent.futures import ThreadPoolExecutor, as_completed

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

API_URL = "https://oxzkyb02sc.execute-api.us-east-1.amazonaws.com/prod"

NUM_ORDERS = 25
CONCURRENCY = 5
POLL_INTERVAL = 0.1
MAX_WAIT = 30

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
# CREATE + TRACK ONE ORDER
# --------------------------------------------------

def test_order(order_number):
    start = time.perf_counter()

    try:
        # Create order
        response = requests.post(
            f"{API_URL}/orders",
            json=payload,
            timeout=10
        )

        if response.status_code != 201:
            return {
                "success": False,
                "order": order_number,
                "reason": f"POST {response.status_code}",
                "time": None
            }

        data = response.json()
        order_id = data["orderID"]

        # Poll until COMPLETED
        while True:
            elapsed = time.perf_counter() - start

            if elapsed > MAX_WAIT:
                return {
                    "success": False,
                    "order": order_number,
                    "reason": "Completion timeout",
                    "time": None
                }

            status_response = requests.get(
                f"{API_URL}/orders/{order_id}",
                timeout=10
            )

            if status_response.status_code == 200:
                order_data = status_response.json()

                if order_data.get("status") == "COMPLETED":
                    completion_time_ms = (
                        time.perf_counter() - start
                    ) * 1000

                    return {
                        "success": True,
                        "order": order_number,
                        "orderID": order_id,
                        "time": completion_time_ms
                    }

            time.sleep(POLL_INTERVAL)

    except Exception as e:
        return {
            "success": False,
            "order": order_number,
            "reason": str(e),
            "time": None
        }


# --------------------------------------------------
# RUN TEST
# --------------------------------------------------

print()
print("========================================")
print("     CLOUDCART END-TO-END TEST")
print("========================================")
print(f"Orders:       {NUM_ORDERS}")
print(f"Concurrency:  {CONCURRENCY}")
print("========================================")
print()

test_start = time.perf_counter()

results = []

with ThreadPoolExecutor(max_workers=CONCURRENCY) as executor:

    futures = [
        executor.submit(test_order, i + 1)
        for i in range(NUM_ORDERS)
    ]

    for future in as_completed(futures):
        result = future.result()
        results.append(result)

        if result["success"]:
            print(
                f"✓ Order {result['order']:02d} completed "
                f"in {result['time']:.2f} ms"
            )
        else:
            print(
                f"✗ Order {result['order']:02d} failed: "
                f"{result['reason']}"
            )


total_duration = time.perf_counter() - test_start


# --------------------------------------------------
# ANALYZE
# --------------------------------------------------

successful = [
    result for result in results
    if result["success"]
]

failed = [
    result for result in results
    if not result["success"]
]

completion_times = sorted(
    result["time"]
    for result in successful
)


if completion_times:

    average = statistics.mean(completion_times)
    median = statistics.median(completion_times)

    p95_index = max(
        0,
        int(0.95 * len(completion_times)) - 1
    )

    p95 = completion_times[p95_index]

    minimum = min(completion_times)
    maximum = max(completion_times)

else:
    average = 0
    median = 0
    p95 = 0
    minimum = 0
    maximum = 0


success_rate = (
    len(successful) / NUM_ORDERS
) * 100


# --------------------------------------------------
# RESULTS
# --------------------------------------------------

print()
print("========================================")
print("        END-TO-END RESULTS")
print("========================================")

print(f"Orders tested:     {NUM_ORDERS}")
print(f"Completed:         {len(successful)}")
print(f"Failed:            {len(failed)}")
print(f"Completion rate:   {success_rate:.2f}%")

print()

print(f"Total test time:   {total_duration:.2f} sec")

print()

print(f"Fastest:           {minimum:.2f} ms")
print(f"Median:            {median:.2f} ms")
print(f"Average:           {average:.2f} ms")
print(f"P95:               {p95:.2f} ms")
print(f"Slowest:           {maximum:.2f} ms")

print("========================================")