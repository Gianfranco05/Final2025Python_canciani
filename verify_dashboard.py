from playwright.sync_api import sync_playwright

def verify_dashboard():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720})

        try:
            print("Navigating to Admin Dashboard...")
            page.goto("http://localhost:4173/admin")

            # Wait for content
            page.wait_for_selector("text=Dashboard Overview")

            # Check for Key Metrics
            if page.is_visible("text=Total Revenue"):
                print("Total Revenue metric found.")
            else:
                raise Exception("Total Revenue metric NOT found.")

            if page.is_visible("text=Recent Orders"):
                print("Recent Orders section found.")
            else:
                raise Exception("Recent Orders section NOT found.")

            # Check for Chart presence (by looking for svg or recharts container)
            # Recharts usually renders an SVG.
            if page.locator("div.recharts-responsive-container").count() > 0:
                print("Charts found.")
            else:
                raise Exception("Charts NOT found.")

            page.screenshot(path="dashboard_stats.png")
            print("Dashboard verified successfully.")

        except Exception as e:
            print(f"Error: {e}")
            page.screenshot(path="dashboard_error.png")
            raise e
        finally:
            browser.close()

if __name__ == "__main__":
    verify_dashboard()
