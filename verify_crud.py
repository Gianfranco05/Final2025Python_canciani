from playwright.sync_api import sync_playwright
import time

def verify_crud():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720})

        try:
            # 1. Navigate to Admin Products
            print("Navigating to Products...")
            page.goto("http://localhost:4173/admin/products")
            page.wait_for_selector("text=Add New", timeout=10000)

            # 2. CREATE
            print("Creating Product...")
            page.click("text=Add New")

            # Go to categories via Sidebar link? No, we are in a modal.
            # First cancel product creation.
            page.click("text=Cancel")
            # Wait for modal to close
            page.wait_for_selector("text=Create Product", state="hidden")
            time.sleep(0.5)

            print("Navigating to Categories...")
            page.click("a[href='/admin/categories']")
            page.wait_for_selector("text=Add New", timeout=10000)

            print("Creating Category...")
            page.click("text=Add New")
            page.fill("input[name='name']", "Test Cat")
            page.click("button:has-text('Create')")

            # Wait for success
            page.wait_for_selector("text=Test Cat", timeout=5000)
            # Wait for modal to close
            page.wait_for_selector("text=Create Category", state="hidden")
            time.sleep(0.5)
            print("Category Created.")

            # Go back to products
            page.click("a[href='/admin/products']")
            page.wait_for_selector("text=Add New")

            print("Creating Product (Again)...")
            page.click("text=Add New")
            page.fill("input[name='name']", "Test Product")
            page.fill("input[name='price']", "100")
            page.fill("input[name='stock']", "10")

            # Select first category
            page.select_option("select[name='category_id']", index=1)

            page.click("button:has-text('Create')")
            # Wait for modal to close and row to appear
            page.wait_for_selector("text=Create Product", state="hidden")
            page.wait_for_selector("text=Test Product", timeout=5000)
            print("Product Created.")
            time.sleep(0.5)

            # 3. EDIT
            print("Editing Product...")
            # Click the edit button for "Test Product".
            row = page.get_by_role("row", name="Test Product").first
            row.get_by_title("Edit").click()

            # Verify fields are pre-filled
            page.wait_for_selector("input[name='name']")
            name_val = page.input_value("input[name='name']")
            if name_val != "Test Product":
                raise Exception(f"Edit form not pre-filled! Found: {name_val}")
            print("Form pre-filled correctly.")

            # Change name
            page.fill("input[name='name']", "Updated Product")
            page.click("button:has-text('Update')")

            # Verify update
            page.wait_for_selector("text=Updated Product", timeout=5000)
            page.wait_for_selector("text=Create Product", state="hidden") # Modal title changes but checking hidden
            print("Product Updated.")

            # 4. DELETE
            print("Deleting Product...")
            # Handle dialog
            page.on("dialog", lambda dialog: dialog.accept())

            row = page.get_by_role("row", name="Updated Product").first
            row.get_by_title("Delete").click()

            # Wait for it to disappear
            page.wait_for_selector("text=Updated Product", state="hidden", timeout=5000)
            print("Product Deleted.")

            page.screenshot(path="crud_success.png")

        except Exception as e:
            print(f"Error: {e}")
            page.screenshot(path="crud_error.png")
            raise e
        finally:
            browser.close()

if __name__ == "__main__":
    verify_crud()
