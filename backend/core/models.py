from django.db import models
from django.contrib.auth.models import User
from django.db.models import Sum
from datetime import date

class Building(models.Model):
    name = models.CharField(max_length=100)
    address = models.TextField()
    city = models.CharField(max_length=50, default='Cluj-Napoca')
    
    def __str__(self):
        return self.name

class Unit(models.Model):
    building = models.ForeignKey(Building, on_delete=models.CASCADE, related_name='units')
    number = models.CharField(max_length=20)
    floor = models.IntegerField()
    rooms = models.IntegerField(default=2)
    surface_area = models.DecimalField(max_digits=6, decimal_places=2, help_text="m2", null=True, blank=True)

    def __str__(self):
        return f"{self.building.name} - Apt {self.number}"

class Tenant(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='tenant_profile')
    phone_number = models.CharField(max_length=20, blank=True)
    id_card_number = models.CharField(max_length=20, blank=True)
    
    def __str__(self):
        return self.user.get_full_name() or self.user.username

class Lease(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='leases')
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE, related_name='leases')
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    monthly_rent = models.DecimalField(max_digits=10, decimal_places=2)
    security_deposit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    contract_file = models.FileField(upload_to='contracts/', null=True, blank=True)

    def __str__(self):
        return f"Lease: {self.tenant} @ {self.unit}"

    @property
    def total_invoiced(self):
        return self.invoices.aggregate(Sum('amount'))['amount__sum'] or 0

    @property
    def total_paid(self):
        return self.payments.aggregate(Sum('amount'))['amount__sum'] or 0

    @property
    def current_balance(self):
        return self.total_invoiced - self.total_paid

class Invoice(models.Model):
    STATUS_CHOICES = [
        ('UNPAID', 'Unpaid'),
        ('PARTIAL', 'Partially Paid'),
        ('PAID', 'Paid'),
        ('OVERDUE', 'Overdue'),
    ]
    TYPE_CHOICES = [
        ('RENT', 'Chirie'),
        ('GAS', 'Gaz'),
        ('ELECTRICITY', 'Curent Electric'),
        ('WATER', 'Apă'),
        ('UTILITIES', 'Alte Utilități'),
        ('MAINTENANCE', 'Mentenanță'),
        ('OTHER', 'Altele'),
    ]

    lease = models.ForeignKey(Lease, on_delete=models.CASCADE, related_name='invoices')
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='RENT')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date_issued = models.DateField(default=date.today)
    due_date = models.DateField()
    description = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='UNPAID')
    pdf_file = models.FileField(upload_to='invoices/', blank=True, null=True)

    def __str__(self):
        return f"Inv #{self.id} - {self.lease.tenant} - {self.amount}"

class Payment(models.Model):
    lease = models.ForeignKey(Lease, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date_paid = models.DateField(default=date.today)
    reference = models.CharField(max_length=100, blank=True, help_text="Transaction ID")
    invoice = models.ForeignKey(Invoice, on_delete=models.SET_NULL, null=True, blank=True, related_name='payments')

    def __str__(self):
        return f"Pay {self.amount} - {self.date_paid}"

class MaintenanceRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('IN_PROGRESS', 'In Progress'),
        ('RESOLVED', 'Resolved'),
        ('CANCELLED', 'Cancelled'),
    ]
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('EMERGENCY', 'Emergency'),
    ]

    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='maintenance_requests')
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE, related_name='maintenance_requests')
    title = models.CharField(max_length=200)
    description = models.TextField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='MEDIUM')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    date_reported = models.DateTimeField(auto_now_add=True)
    date_resolved = models.DateTimeField(null=True, blank=True)
    photo = models.ImageField(upload_to='maintenance_photos/', null=True, blank=True)

    def __str__(self):
        return f"{self.title} - {self.status}"
