from playwright.sync_api import sync_playwright, expect
import time

def verify_admin_data():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Use a larger viewport to capture the table
        page = browser.new_page(viewport={"width": 1280, "height": 720})

        try:
            # 1. Navigate to the Admin Dashboard (Clients page)
            print("Navigating to Admin Clients page...")
            page.goto("http://localhost:4173/admin/clients")

            # 2. Wait for the table to load
            # We expect to see "Gianfranco" which we saw in the curl response
            print("Waiting for client data...")
            # Wait for either the row with data OR the "No data available" text to ensure it finished loading
            # But we expect data.
            # The curl showed: {"name":"Gianfranco","lastname":"Canciani",...}

            # Wait for a specific cell content
            try:
                page.wait_for_selector("text=Gianfranco", timeout=10000)
                print("Found client: Gianfranco")
            except:
                print("Could not find client 'Gianfranco'. taking screenshot of what IS there.")

            # 3. Take a screenshot of the Clients table
            page.screenshot(path="verification_clients.png")
            print("Screenshot saved to verification_clients.png")

            # 4. Navigate to Products page
            print("Navigating to Admin Products page...")
            page.click("text=Products") # Assuming sidebar link

            # 5. Wait for load (likely empty, but should show table structure)
            time.sleep(2)
            page.screenshot(path="verification_products.png")
            print("Screenshot saved to verification_products.png")

        except Exception as e:
            print(f"Error during verification: {e}")
            page.screenshot(path="verification_error.png")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_admin_data()
