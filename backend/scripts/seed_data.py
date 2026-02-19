
import os
import django
import sys
from datetime import date, timedelta

# Setup Django
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import Building, Unit, Tenant, Lease, Invoice, Payment

def seed():
    print("Seeding data...")
    
    # Create Superuser
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'admin')
        print("Created superuser: admin/admin")

    # Create Tenant User
    t_user, created = User.objects.get_or_create(username='tenant1', email='tenant1@example.com')
    if created:
        t_user.set_password('pass')
        t_user.first_name = 'Ion'
        t_user.last_name = 'Popescu'
        t_user.save()
        print("Created tenant user: tenant1/pass")

    # Create Tenant Profile
    tenant, _ = Tenant.objects.get_or_create(user=t_user, defaults={'phone_number': '0700123456'})

    # Create Building
    building, _ = Building.objects.get_or_create(
        name='Bentley Residence',
        defaults={'address': 'Str. Primaverii 20', 'city': 'Cluj-Napoca'}
    )

    # Create Unit
    unit, _ = Unit.objects.get_or_create(
        building=building,
        number='101',
        defaults={'floor': 1, 'rooms': 2, 'surface_area': 55.0}
    )

    # Create Lease
    lease, created = Lease.objects.get_or_create(
        tenant=tenant,
        unit=unit,
        defaults={
            'start_date': date.today() - timedelta(days=60),
            'monthly_rent': 450.00,
            'security_deposit': 450.00
        }
    )

    if created:
        print("Created lease for Unit 101")
        
        # Create Invoices
        # 1. Rent last month (Paid)
        inv1 = Invoice.objects.create(
            lease=lease,
            type='RENT',
            amount=450.00,
            date_issued=date.today() - timedelta(days=30),
            due_date=date.today() - timedelta(days=25),
            status='PAID'
        )
        Payment.objects.create(lease=lease, invoice=inv1, amount=450.00, date_paid=date.today() - timedelta(days=28))
        
        # 2. Rent this month (Unpaid)
        Invoice.objects.create(
            lease=lease,
            type='RENT',
            amount=450.00,
            date_issued=date.today(),
            due_date=date.today() + timedelta(days=5),
            status='UNPAID'
        )
        print("Created invoices and payments")

if __name__ == '__main__':
    seed()
