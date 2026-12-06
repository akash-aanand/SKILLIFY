import React, { createContext, useContext, useEffect, useState } from 'react';
import { mockStore } from '../mocks/mockStore';
import {
  skillService,
  certificationService,
  trainingService,
  notificationService,
  adminService,
  supportService,
} from '../services/api';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const [state, setState] = useState(() => mockStore.getState());

  useEffect(() => {
    const unsubscribe = mockStore.subscribe((nextState) => {
      setState({ ...nextState });
    });
    return unsubscribe;
  }, []);

  const actions = {
    addSkill: skillService.addSkill,
    updateSkill: skillService.updateSkill,
    deleteSkill: skillService.deleteSkill,

    addCertification: certificationService.addCertification,
    updateCertification: certificationService.updateCertification,
    deleteCertification: certificationService.deleteCertification,
    sendCertReminder: certificationService.sendReminder,

    addCourse: trainingService.addCourse,
    updateCourse: trainingService.updateCourse,
    deleteCourse: trainingService.deleteCourse,
    recommendCourse: trainingService.recommendCourse,
    enrollCourse: trainingService.enrollCourse,
    updateAssignmentProgress: trainingService.updateAssignmentProgress,

    markNotificationRead: notificationService.markRead,
    markAllNotificationsRead: notificationService.markAllRead,

    addEmployee: adminService.addEmployee,
    updateEmployee: adminService.updateEmployee,
    updateEmployeeStatus: adminService.updateEmployeeStatus,

    addCategory: adminService.addCategory,
    updateCategory: adminService.updateCategory,
    deleteCategory: adminService.deleteCategory,

    addCertCatalogueItem: adminService.addCertCatalogueItem,
    updateCertCatalogueItem: adminService.updateCertCatalogueItem,
    deleteCertCatalogueItem: adminService.deleteCertCatalogueItem,

    saveRoleRequirements: adminService.saveRoleRequirements,
    deleteRoleRequirements: adminService.deleteRoleRequirements,
    updateAlertRules: adminService.updateAlertRules,

    createSupportTicket: supportService.createTicket,
    resetDemoData: adminService.resetDemoData,
  };

  return (
    <DataContext.Provider value={{ state, store: state, ...actions }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
};
