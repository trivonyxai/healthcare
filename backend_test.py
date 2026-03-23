import requests
import sys
import json
from datetime import datetime

class SanjeeviniAPITester:
    def __init__(self, base_url="https://health-sanjeevini.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.user_id = None
        self.admin_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "status": "PASSED" if success else "FAILED",
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}, Expected: {expected_status}"
            
            if not success:
                try:
                    error_detail = response.json().get('detail', 'No error detail')
                    details += f", Error: {error_detail}"
                except:
                    details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success and response.content else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}",
            "phone": f"9876543{timestamp[-3:]}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@sanjeevini.com",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=admin_data
        )
        
        if success and 'access_token' in response:
            self.admin_token = response['access_token']
            self.admin_id = response['user']['id']
            return True
        return False

    def test_user_login(self):
        """Test user login with registered credentials"""
        timestamp = datetime.now().strftime('%H%M%S')
        login_data = {
            "email": f"testuser_{timestamp}@test.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        return success

    def test_get_current_user(self):
        """Test get current user endpoint"""
        if not self.token:
            self.log_test("Get Current User", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            headers={'Authorization': f'Bearer {self.token}'}
        )
        return success

    def test_get_services(self):
        """Test get all services"""
        success, response = self.run_test(
            "Get All Services",
            "GET",
            "services",
            200
        )
        
        if success and isinstance(response, list) and len(response) > 0:
            self.log_test("Services Data Validation", True, f"Found {len(response)} services")
            return response[0]['id']  # Return first service ID for booking test
        else:
            self.log_test("Services Data Validation", False, "No services found")
            return None

    def test_get_service_detail(self, service_id):
        """Test get single service detail"""
        if not service_id:
            self.log_test("Get Service Detail", False, "No service ID available")
            return False
            
        success, response = self.run_test(
            "Get Service Detail",
            "GET",
            f"services/{service_id}",
            200
        )
        return success

    def test_create_booking(self, service_id):
        """Test create booking"""
        if not self.token or not service_id:
            self.log_test("Create Booking", False, "Missing token or service ID")
            return None
            
        booking_data = {
            "service_id": service_id,
            "name": "Test Patient",
            "phone": "9876543210",
            "email": "patient@test.com",
            "address": "123 Test Street, Test Area",
            "city": "Hyderabad",
            "preferred_date": "2024-12-25",
            "preferred_time": "Morning (8 AM - 12 PM)",
            "special_requirements": "Test booking for API testing"
        }
        
        success, response = self.run_test(
            "Create Booking",
            "POST",
            "bookings",
            200,
            data=booking_data,
            headers={'Authorization': f'Bearer {self.token}'}
        )
        
        if success and 'id' in response:
            return response['id']
        return None

    def test_get_user_bookings(self):
        """Test get user bookings"""
        if not self.token:
            self.log_test("Get User Bookings", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Get User Bookings",
            "GET",
            "bookings",
            200,
            headers={'Authorization': f'Bearer {self.token}'}
        )
        return success

    def test_get_admin_bookings(self):
        """Test get all bookings as admin"""
        if not self.admin_token:
            self.log_test("Get Admin Bookings", False, "No admin token available")
            return False
            
        success, response = self.run_test(
            "Get Admin Bookings",
            "GET",
            "bookings",
            200,
            headers={'Authorization': f'Bearer {self.admin_token}'}
        )
        return success

    def test_update_booking_status(self, booking_id):
        """Test update booking status as admin"""
        if not self.admin_token or not booking_id:
            self.log_test("Update Booking Status", False, "Missing admin token or booking ID")
            return False
            
        update_data = {"status": "confirmed"}
        
        success, response = self.run_test(
            "Update Booking Status",
            "PATCH",
            f"bookings/{booking_id}",
            200,
            data=update_data,
            headers={'Authorization': f'Bearer {self.admin_token}'}
        )
        return success

    def test_admin_stats(self):
        """Test admin stats endpoint"""
        if not self.admin_token:
            self.log_test("Get Admin Stats", False, "No admin token available")
            return False
            
        success, response = self.run_test(
            "Get Admin Stats",
            "GET",
            "admin/stats",
            200,
            headers={'Authorization': f'Bearer {self.admin_token}'}
        )
        
        if success:
            required_fields = ['total_bookings', 'pending_bookings', 'confirmed_bookings', 'total_users']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                self.log_test("Admin Stats Validation", False, f"Missing fields: {missing_fields}")
            else:
                self.log_test("Admin Stats Validation", True, "All required fields present")
        
        return success

    def test_payment_checkout(self, booking_id):
        """Test payment checkout session creation"""
        if not self.token or not booking_id:
            self.log_test("Payment Checkout", False, "Missing token or booking ID")
            return False
            
        checkout_data = {
            "booking_id": booking_id,
            "origin_url": self.base_url
        }
        
        success, response = self.run_test(
            "Payment Checkout",
            "POST",
            "payments/checkout",
            200,
            data=checkout_data,
            headers={'Authorization': f'Bearer {self.token}'}
        )
        
        if success and 'url' in response:
            self.log_test("Payment URL Generation", True, "Stripe checkout URL generated")
            return response.get('session_id')
        return None

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting Sanjeevini Healthcare API Tests")
        print("=" * 50)
        
        # Test user registration and authentication
        if not self.test_user_registration():
            print("❌ User registration failed, stopping tests")
            return False
            
        # Test admin login
        if not self.test_admin_login():
            print("❌ Admin login failed, continuing with limited tests")
        
        # Test user authentication
        self.test_get_current_user()
        
        # Test services
        service_id = self.test_get_services()
        if service_id:
            self.test_get_service_detail(service_id)
            
            # Test booking flow
            booking_id = self.test_create_booking(service_id)
            if booking_id:
                self.test_get_user_bookings()
                
                # Test admin functions
                if self.admin_token:
                    self.test_get_admin_bookings()
                    self.test_update_booking_status(booking_id)
                    self.test_admin_stats()
                
                # Test payment flow
                session_id = self.test_payment_checkout(booking_id)
                if session_id:
                    self.log_test("Payment Integration", True, "Stripe integration working")
        
        # Print final results
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        print(f"✅ Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Print failed tests
        failed_tests = [result for result in self.test_results if result['status'] == 'FAILED']
        if failed_tests:
            print("\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = SanjeeviniAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())