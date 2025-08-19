from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Device, Location
from .serializers import DeviceSerializer, LocationSerializer

class DeviceViewSet(viewsets.ModelViewSet):
    queryset = Device.objects.all()
    serializer_class = DeviceSerializer

class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.select_related("device").all()
    serializer_class = LocationSerializer

    @action(detail=False)
    def latest(self, request):
        latest = {}
        for loc in Location.objects.order_by("-created_at"):
            if loc.device_id not in latest:
                latest[loc.device_id] = loc
        return Response(LocationSerializer(latest.values(), many=True).data)
