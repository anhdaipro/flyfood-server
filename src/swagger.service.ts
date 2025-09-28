import { Injectable } from '@nestjs/common';
import { OpenAPIObject } from '@nestjs/swagger';

@Injectable()
export class SwaggerService {
  private document: OpenAPIObject;

  setDocument(document: OpenAPIObject) {
    this.document = document;
  }

  getDocument(): OpenAPIObject {
    return this.document;
  }
  getControllersAndActions(): {
    [controller: string]: Array<{ method: string; path: string; summary?: string }>
  } {
    const grouped: {
      [controller: string]: Array<{ method: string; path: string; summary?: string; }>
    } = {};

    if (!this.document.paths) return grouped;

    for (const [fullPath, methodsObj] of Object.entries(this.document.paths)) {
      for (const [methodKey, details] of Object.entries(methodsObj as any)) {
        const method = methodKey.toUpperCase();
        const summary: string = (details as any).summary || '';
        const tags: string[] = (details as any).tags || [];

        // Lấy controller từ tags[0] hoặc default
        const controller = tags.length > 0 ? tags[0] : 'default';

        if (!grouped[controller]) grouped[controller] = [];
        grouped[controller].push({ method, path: fullPath, summary });
      }
    }

    return grouped;
  }
}