import { Injectable } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
import { PATH_METADATA, METHOD_METADATA } from '@nestjs/common/constants';
import { RequestMethod } from '@nestjs/common';

const RequestMethodMap = {
  [RequestMethod.GET]: 'GET',
  [RequestMethod.POST]: 'POST',
  [RequestMethod.PUT]: 'PUT',
  [RequestMethod.DELETE]: 'DELETE',
  [RequestMethod.PATCH]: 'PATCH',
  [RequestMethod.ALL]: 'ALL',
  [RequestMethod.OPTIONS]: 'OPTIONS',
  [RequestMethod.HEAD]: 'HEAD',
};
@Injectable()
export class PermissionScanner {
  constructor(
    private readonly discovery: DiscoveryService,
    private readonly reflector: Reflector,
  ) {}

    getController(){
        const controllers = this.discovery.getControllers();
        const result:string[] = [];
        for (const wrapper of controllers) {
            const { instance } = wrapper;
            if (!instance) continue;
            const controllerName =
            this.reflector.get<string>('controller', instance.constructor) ||
            instance.constructor.name;
            result.push(controllerName);
        }
        return result
    }

    getActions(controllerNameChoice?: string) {
        const controllers = this.discovery.getControllers();
        const grouped: Record<string, any[]> = {};
        for (const wrapper of controllers) {
        const { instance, metatype } = wrapper;
        if (!instance || !metatype) continue;

        // 👇 Nếu có truyền controllerName thì lọc
        if (controllerNameChoice && metatype.name !== controllerNameChoice) {
            continue;
        }
        const controllerName = metatype.name
        
        const controllerPath =
            Reflect.getMetadata(PATH_METADATA, instance.constructor) || '';

        const prototype = Object.getPrototypeOf(instance);
        const methodNames = Object.getOwnPropertyNames(prototype).filter(
            (m) => m !== 'constructor',
        );

        for (const method of methodNames) {
            const actionMeta = this.reflector.get<{ code: string; description?: string }>(
            'action',
            prototype[method],
            );

            if (actionMeta) {
            const routePath = Reflect.getMetadata(PATH_METADATA, prototype[method]) || '';
            let path = `/${controllerPath}`
            if(routePath && routePath !== '/'){
                path = `/${controllerPath}${routePath ? '/' + routePath : ''}`.replace(/\/+/g, '/');
            }
            const requestMethod: RequestMethod =
                Reflect.getMetadata(METHOD_METADATA, prototype[method]) ?? RequestMethod.GET;

            if (!grouped[controllerName]) {
                grouped[controllerName] = [];
            }
            grouped[controllerName].push({
                action: actionMeta.code,
                sumary: actionMeta.description ?? '',
                path,
                method: RequestMethod[requestMethod], // map số → string
            });
            }
        }
        }

        return Object.entries(grouped).map(([controller, actions]) => ({
        controller,
        actions,
        }));
    }
}
