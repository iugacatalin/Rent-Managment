from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Q
from .models import Building, Unit, Tenant, Lease, Invoice, Payment, MaintenanceRequest
from .serializers import (
    BuildingSerializer, UnitSerializer, TenantSerializer, 
    LeaseSerializer, InvoiceSerializer, PaymentSerializer,
    MaintenanceRequestSerializer
)

class BuildingViewSet(viewsets.ModelViewSet):
    queryset = Building.objects.all()
    serializer_class = BuildingSerializer
    permission_classes = [permissions.IsAuthenticated]

class UnitViewSet(viewsets.ModelViewSet):
    queryset = Unit.objects.all()
    serializer_class = UnitSerializer
    permission_classes = [permissions.IsAuthenticated]

class TenantViewSet(viewsets.ModelViewSet):
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def me(self, request):
        try:
            tenant = request.user.tenant_profile
            serializer = self.get_serializer(tenant)
            return Response(serializer.data)
        except Tenant.DoesNotExist:
            return Response({"detail": "User is not a tenant"}, status=404)

class LeaseViewSet(viewsets.ModelViewSet):
    serializer_class = LeaseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # For 'current' action, we only want the user's OWN lease, even if admin.
        # Admins don't usually have leases, so this should return empty for them unless they really are a tenant.
        if self.action == 'current':
             return Lease.objects.filter(tenant__user=user)
        
        if user.is_staff:
            return Lease.objects.all()
        # Tenants see only their own leases
        return Lease.objects.filter(tenant__user=user)

    @action(detail=False, methods=['get'])
    def current(self, request):
        """Get the single active lease for the current user"""
        lease = self.get_queryset().filter(is_active=True).first()
        if lease:
            serializer = self.get_serializer(lease)
            return Response(serializer.data)
        return Response({"detail": "No active lease found"}, status=404)

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Invoice.objects.all()
        return Invoice.objects.filter(lease__tenant__user=user).order_by('-due_date')

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Payment.objects.all()
        return Payment.objects.filter(lease__tenant__user=user).order_by('-date_paid')

class MaintenanceRequestViewSet(viewsets.ModelViewSet):
    serializer_class = MaintenanceRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return MaintenanceRequest.objects.all().order_by('-date_reported')
        return MaintenanceRequest.objects.filter(tenant__user=user).order_by('-date_reported')

    def perform_create(self, serializer):
        # Auto-assign tenat and unit for the user
        try:
            tenant = self.request.user.tenant_profile
            # Logic: If tenant has multiple leases/units, front-end might send unit. 
            # Or we find active lease unit.
            # Simple approach: Find active lease unit.
            active_lease = Lease.objects.filter(tenant=tenant, is_active=True).first()
            if active_lease:
                serializer.save(tenant=tenant, unit=active_lease.unit)
            else:
                # Fallback or error if no unit (shouldn't happen for active tenant)
                serializer.save(tenant=tenant)
        except Tenant.DoesNotExist:
            # If admin creates? Typically tenants create. Admin creating probably needs manual assignment.
            # For now, assume admin doesn't create tickets for tenants via this specific endpoint logic blindly.
            serializer.save()
