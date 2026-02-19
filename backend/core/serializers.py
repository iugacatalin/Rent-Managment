from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Building, Unit, Tenant, Lease, Invoice, Payment, MaintenanceRequest

# Properties
class BuildingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Building
        fields = '__all__'

class UnitSerializer(serializers.ModelSerializer):
    building_name = serializers.CharField(source='building.name', read_only=True)
    
    class Meta:
        model = Unit
        fields = '__all__'

# Tenants & Users
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class TenantSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    # Write-only fields for creation
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(write_only=True)
    last_name = serializers.CharField(write_only=True)
    email = serializers.EmailField(write_only=True)

    class Meta:
        model = Tenant
        fields = ['id', 'user', 'phone_number', 'id_card_number', 'username', 'password', 'first_name', 'last_name', 'email']

    def create(self, validated_data):
        user_data = {
            'username': validated_data.pop('username'),
            'password': validated_data.pop('password'),
            'first_name': validated_data.pop('first_name'),
            'last_name': validated_data.pop('last_name'),
            'email': validated_data.pop('email')
        }
        user = User.objects.create_user(**user_data)
        tenant = Tenant.objects.create(user=user, **validated_data)
        return tenant

# Financials
class InvoiceSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    tenant_name = serializers.CharField(source='lease.tenant.user.get_full_name', read_only=True)
    unit_name = serializers.CharField(source='lease.unit.__str__', read_only=True)

    class Meta:
        model = Invoice
        fields = '__all__'

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'

class LeaseSerializer(serializers.ModelSerializer):
    unit = UnitSerializer(read_only=True)
    # Allow writing unit_id for creation
    unit_id = serializers.PrimaryKeyRelatedField(
        queryset=Unit.objects.all(), source='unit', write_only=True
    )
    tenant = TenantSerializer(read_only=True)
    # Allow writing tenant_id for creation
    tenant_id = serializers.PrimaryKeyRelatedField(
        queryset=Tenant.objects.all(), source='tenant', write_only=True
    )
    
    tenant_name = serializers.CharField(source='tenant.user.get_full_name', read_only=True)
    balance = serializers.DecimalField(source='current_balance', max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Lease
        fields = '__all__'

class MaintenanceRequestSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source='tenant.user.get_full_name', read_only=True)
    unit_name = serializers.CharField(source='unit.__str__', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)

    class Meta:
        model = MaintenanceRequest
        fields = '__all__'
        read_only_fields = ['tenant', 'unit', 'date_reported', 'date_resolved']

    def create(self, validated_data):
        # Auto-assign tenant and unit from context if possible, or validated data
        # Front-end will likely pass unit, but tenant comes from request user
        # This logic generally belongs in ViewSet perform_create, but here we can validating.
        return super().create(validated_data)
