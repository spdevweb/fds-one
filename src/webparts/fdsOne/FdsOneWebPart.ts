import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import { IPropertyPaneConfiguration, PropertyPaneTextField } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { FdsOne } from './components/FdsOne';
import { IDataService } from './services/models';
import { SharePointDataService } from './services/SharePointDataService';

export interface IFdsOneWebPartProps {
  projectsList: string;
  initiativesList: string;
  urlsList: string;
  notesList: string;
  accessList: string;
  historyList: string;
  siteUrl: string;
}

export default class FdsOneWebPart extends BaseClientSideWebPart<IFdsOneWebPartProps> {
  private service(): IDataService {
    return new SharePointDataService(
      this.context.spHttpClient, (this.properties.siteUrl ? this.properties.siteUrl.replace(/\/+$/, '') : this.context.pageContext.web.absoluteUrl),
      this.properties.projectsList || 'Project Definition', this.properties.initiativesList || 'Initiatives',
      { name: this.context.pageContext.user.displayName, email: this.context.pageContext.user.email },
      this.properties.urlsList || 'Project URLs', this.properties.notesList || 'Initiative Notes', this.properties.accessList || 'Access', this.properties.historyList || 'Initiative Status History');
  }

  public render(): void {
    ReactDom.render(React.createElement(FdsOne, { service: this.service() }), this.domElement);
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{
        header: { description: 'FDS ONE settings' },
        groups: [{
          groupName: 'Data',
          groupFields: [
            PropertyPaneTextField('siteUrl', { label: 'Site address of the lists (leave empty for this site)' }),
            PropertyPaneTextField('projectsList', { label: 'Projects list name' }),
            PropertyPaneTextField('initiativesList', { label: 'Initiatives list name' }),
            PropertyPaneTextField('urlsList', { label: 'Project URLs list name' }),
            PropertyPaneTextField('notesList', { label: 'Initiative Notes list name' }),
            PropertyPaneTextField('accessList', { label: 'Access list name' }),
            PropertyPaneTextField('historyList', { label: 'Initiative Status History list name' })
          ]
        }]
      }]
    };
  }
}
