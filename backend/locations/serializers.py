from rest_framework import serializers
from .models import Device, Location

class DeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Device
        fields = ["id", "name"]

class LocationSerializer(serializers.ModelSerializer):
    device = DeviceSerializer(read_only=True)
    device_id = serializers.PrimaryKeyRelatedField(source="device", queryset=Device.objects.all(), write_only=True)
    class Meta:
        model = Location
        fields = ["id", "device", "device_id", "lat", "lng", "created_at"]
