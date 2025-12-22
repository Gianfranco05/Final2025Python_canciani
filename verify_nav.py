from playwright.sync_api import sync_playwright, expect
import time

def verify_navigation():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 720})
        page = context.new_page()

        try:
            # 1. Go to Admin Dashboard
            print("Navigating to Admin Dashboard...")
            page.goto("http://localhost:4173/admin")
            time.sleep(2)
            page.screenshot(path="debug_dashboard.png")

            # 2. Click on "Products"
            print("Clicking 'Products'...")
            page.click("text=Products")
            time.sleep(2) # Wait for potential load/render
            page.screenshot(path="debug_products.png")

            # Check if URL changed
            print(f"Current URL: {page.url}")

            # Check if table is visible
            if page.is_visible("table"):
                print("Table found on Products page.")
            else:
                print("NO Table found on Products page.")

            # 3. Click on "Clients"
            print("Clicking 'Clients'...")
            page.click("text=Clients")
            time.sleep(2)
            page.screenshot(path="debug_clients.png")
            print(f"Current URL: {page.url}")

            if page.is_visible("table"):
                 print("Table found on Clients page.")
            else:
                 print("NO Table found on Clients page.")

        except Exception as e:
            print(f"Error: {e}")
            page.screenshot(path="debug_error.png")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_navigation()
