import * as React from 'react';
import { Link } from '@tanstack/react-router';
import {
  Breadcrumb,
  BreadcrumbItem as UiBreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  to?: string;
}

export interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
}

function BreadcrumbRouterLink({ target, label }: { target: string; label: string }) {
  if (target.startsWith('/shop?')) {
    const params = new URLSearchParams(target.slice('/shop?'.length));
    const category = params.get('category') || undefined;
    const search = params.get('search') || undefined;
    return (
      <Link
        to="/shop"
        search={{
          ...(category ? { category } : {}),
          ...(search ? { search } : {}),
        }}
        className="hover:text-foreground transition-colors duration-150"
      >
        {label}
      </Link>
    );
  }

  return (
    <Link to={target} className="hover:text-foreground transition-colors duration-150">
      {label}
    </Link>
  );
}

export default function Breadcrumbs({ items = [] }: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <UiBreadcrumbItem>
          <Link to="/" className="hover:text-foreground transition-colors duration-150">
            Home
          </Link>
        </UiBreadcrumbItem>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const target = item.href ?? item.to;
          return (
            <React.Fragment key={`${item.label}-${index}`}>
              <BreadcrumbSeparator />
              <UiBreadcrumbItem>
                {isLast || !target ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbRouterLink target={target} label={item.label} />
                )}
              </UiBreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
