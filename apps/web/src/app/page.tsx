'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Table,
  Typography,
} from 'antd';

const { Title } = Typography;

type ProductionOrder = {
  id: string;
  reference: string;
  product: string;
  quantity: number;
  startDate: string;
  endDate: string;
  status: 'planned' | 'scheduled' | 'in_progress' | 'completed';
};

type CreateOrderForm = {
  reference: string;
  product: string;
  quantity: number;
  startDate: { format: (format: string) => string };
  endDate: { format: (format: string) => string };
  status: ProductionOrder['status'];
};

export default function Home() {
  const [form] = Form.useForm<CreateOrderForm>();
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [creating, setCreating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadOrders() {
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/orders');

      if (!response.ok) {
        throw new Error('Could not load production orders');
      }

      const body = await response.json();
      setOrders(body);
    } catch (error) {
      message.error('Error loading production orders');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateOrder(values: CreateOrderForm) {
    setCreating(true);

    try {
      const payload = {
        reference: values.reference,
        product: values.product,
        quantity: values.quantity,
        startDate: values.startDate.format('YYYY-MM-DDTHH:mm:ss'),
        endDate: values.endDate.format('YYYY-MM-DDTHH:mm:ss'),
        status: values.status,
      };

      const response = await fetch('http://localhost:3000/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Could not create production order');
      }

      message.success('Production order created');
      setModalOpen(false);
      form.resetFields();
      await loadOrders();
    } catch (error) {
      message.error('Error creating production order');
      console.error(error);
    } finally {
      setCreating(false);
    }
  }

  async function handleRescheduleConflicts() {
    setRescheduling(true);

    try {
      const response = await fetch(
        'http://localhost:3000/orders/reschedule-conflicts',
        {
          method: 'POST',
        },
      );

      if (!response.ok) {
        throw new Error('Could not reschedule conflicts');
      }

      const body = await response.json();

      message.success(`Rescheduled ${body.updated} order(s)`);
      await loadOrders();
    } catch (error) {
      message.error('Error rescheduling conflicts');
      console.error(error);
    } finally {
      setRescheduling(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const columns = [
    {
      title: 'Reference',
      dataIndex: 'reference',
      key: 'reference',
    },
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      key: 'startDate',
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Title level={2}>Production Orders</Title>

        <Space>
          <Button type="primary" onClick={() => setModalOpen(true)}>
            New Order
          </Button>

          <Button
            loading={rescheduling}
            onClick={handleRescheduleConflicts}
          >
            Reschedule Conflicts
          </Button>
        </Space>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          pagination={false}
        />
      </Space>

      <Modal
        title="New Production Order"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={creating}
        okText="Create"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'planned' }}
          onFinish={handleCreateOrder}
        >
          <Form.Item
            label="Reference"
            name="reference"
            rules={[{ required: true, message: 'Reference is required' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Product"
            name="product"
            rules={[{ required: true, message: 'Product is required' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Quantity"
            name="quantity"
            rules={[{ required: true, message: 'Quantity is required' }]}
          >
            <InputNumber min={1} precision={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Start Date"
            name="startDate"
            rules={[{ required: true, message: 'Start Date is required' }]}
          >
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="End Date"
            name="endDate"
            rules={[{ required: true, message: 'End Date is required' }]}
          >
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: 'Status is required' }]}
          >
            <Select
              options={[
                { label: 'planned', value: 'planned' },
                { label: 'scheduled', value: 'scheduled' },
                { label: 'in_progress', value: 'in_progress' },
                { label: 'completed', value: 'completed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}