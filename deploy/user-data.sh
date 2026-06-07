#!/bin/bash
set -euxo pipefail

dnf install -y nginx
systemctl enable --now nginx
mkdir -p /usr/share/nginx/html
chown -R ec2-user:ec2-user /usr/share/nginx/html
