import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

class BrainMRIModel(nn.Module):
    def __init__(self, num_classes: int = 4, pretrained: bool = True):
        super(BrainMRIModel, self).__init__()
        weights = ResNet18_Weights.DEFAULT if pretrained else None
        self.backbone = resnet18(weights=weights)
        
        # Save feature maps for Grad-CAM
        self.gradients = None
        self.activations = None
        
        # Replace the FC classification head
        in_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(in_features, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, num_classes)
        )

    def activations_hook(self, grad):
        self.gradients = grad

    def get_activations_gradient(self):
        return self.gradients

    def get_activations(self, x):
        # Extract activations up to layer4
        x = self.backbone.conv1(x)
        x = self.backbone.bn1(x)
        x = self.backbone.relu(x)
        x = self.backbone.maxpool(x)

        x = self.backbone.layer1(x)
        x = self.backbone.layer2(x)
        x = self.backbone.layer3(x)
        x = self.backbone.layer4(x)
        return x

    def forward(self, x):
        # Normal forward pass
        x = self.backbone(x)
        return x

    def forward_with_gradcam(self, x):
        # Forward pass with feature registration for Grad-CAM
        x_feat = self.backbone.conv1(x)
        x_feat = self.backbone.bn1(x_feat)
        x_feat = self.backbone.relu(x_feat)
        x_feat = self.backbone.maxpool(x_feat)

        x_feat = self.backbone.layer1(x_feat)
        x_feat = self.backbone.layer2(x_feat)
        x_feat = self.backbone.layer3(x_feat)
        x_feat = self.backbone.layer4(x_feat)
        
        # Register hook on activations
        self.activations = x_feat
        if x_feat.requires_grad:
            h = x_feat.register_hook(self.activations_hook)
        
        # Complete forward pass
        out = self.backbone.avgpool(x_feat)
        out = torch.flatten(out, 1)
        out = self.backbone.fc(out)
        return out
